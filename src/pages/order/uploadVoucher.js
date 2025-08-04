import React, { Component } from 'react';
import {
    View,
    Image,
    StyleSheet,
    TextInput,
    Text,
    ScrollView,
    TouchableOpacity
} from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import ImagePicker from '../../component/imagePicker'
import Loading from '../../component/loading'
import api from '../../api/api'
import util from '../../common/utils'


//上传凭据 界面
export default class uploadVoucher extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isOpen: false,
            isLoading: false,
            pickType: '',
            expressway_money: '',//高速费用
            expressway_image: [],//高速费用凭证
            park_money: '',//停车费
            park_image: [],//停车费凭证
            other_money: '',//其他费用
            other_image: [],//其他费用凭证
        }
    }

    pickImageSuc(source) {
        let path = source.path
        let uri = source.uri
        this.setState({ isLoading: true })
        let { pickType, expressway_image, park_image, other_image } = this.state
        let default_image = {
            uri: uri,
            type: "multipart/form-data",
            name: util.getFileName(path)
        }
        let datakey = []
        datakey['image_file_storageImage'] = default_image
        api.uploadImage(datakey).then(res => {
            this.setState({ isLoading: false })
            if (res.status == 0) {
                let url = res.data.imageUrl
                 if (pickType == 'expressway') {
                    expressway_image.push(url)
                    this.setState({ expressway_image })
                } else if (pickType == 'park') {
                    park_image.push(url)
                    this.setState({ park_image })
                }else if (pickType == 'other') {
                    other_image.push(url)
                    this.setState({ other_image })
                }
            }
        })
    }


    onSubmit(){
        let { expressway_image,expressway_money, park_image,park_money,other_image,other_money } = this.state
        if(expressway_money&&expressway_image.length==0){
            util.onToast('请上传高速费用凭证')
            return false
        }
        if(!expressway_money&&expressway_image.length>0){
            util.onToast('请补充高速费用金额')
            return false
        }
        if(park_money&&park_image.length==0){
            util.onToast('请上传停车费用凭证')
            return false
        }
        if(!park_money&&park_image.length>0){
            util.onToast('请补充停车费用金额')
            return false
        }
        if(other_money&&other_image.length==0){
            util.onToast('请上传其他费用凭证')
            return false
        }
        if(!other_money&&other_image.length>0){
            util.onToast('请补充其他费用金额')
            return false
        }
        let params = this.props.route.params
        let datakey=[]
        datakey['order_sn']=params.order_sn
        if(expressway_money){
            datakey['expressway_money'] = expressway_money
        }
        if(expressway_image.length>0){
            datakey['expressway_image'] = expressway_image.toString()
        }
        if(park_money){
            datakey['park_money'] = park_money
        }
        if(park_image.length>0){
            datakey['park_image'] = park_image.toString()
        }
        if(other_money){
            datakey['other_money'] = other_money
        }
        if(other_image.length>0){
            datakey['other_money_image'] = other_image.toString()
        }
        this.setState({isLoading:true})
        api.uploadEvidence(datakey).then(res=>{
            this.setState({isLoading:true})
            util.onToast(res.msg)
            if(res.status==0){
                params.callback()
                this.props.navigation.pop()
            }
        })
    }

    render() {
        let { unload_image, expressway_image, park_image, in_storage_image, carry_image, other_image } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '上传凭据' }} />
                <ScrollView style={{ flex: 1 }}>
                    <View>
                        <View style={{ paddingHorizontal: 15, paddingTop: 20, paddingBottom: 14 }}>
                            <Text style={{ fontSize: 14, color: '#999999' }}>代付费凭证</Text>
                        </View>
                        <View style={[styles.upload_view, { marginBottom: 10 }]}>
                            <View style={styles.input_rows}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>高速费</Text>
                                <TextInput
                                    placeholder='如代付了高速费用，请补充金额'
                                    underlineColorAndroid={'transparent'}
                                    style={{ flex: 1, fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setState({expressway_money:txt})}
                                />
                            </View>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                {
                                    expressway_image.map((item, index) => {
                                        return (
                                            <Image
                                                key={index}
                                                source={{ uri: item }}
                                                resizeMode={'cover'}
                                                style={{ width: 70, height: 70, marginRight: 10, borderRadius: 10 }}
                                            />
                                        )
                                    })
                                }
                                <TouchableOpacity onPress={() => this.setState({ pickType: 'expressway', isOpen: true })} style={styles.upload_item}>
                                    <Icon name='add-outline' size={25} color="#BBBBBB" />
                                </TouchableOpacity>
                            </View>
                            <View style={{ paddingVertical: 15 }}>
                                <Text style={{ fontSize: 12, color: '#999999' }}>请上传照片凭证，支持上传照片</Text>
                            </View>
                        </View>
                        <View style={[styles.upload_view, { marginBottom: 10 }]}>
                            <View style={styles.input_rows}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>停车费</Text>
                                <TextInput
                                    placeholder='如代付了停车费用，请补充金额'
                                    underlineColorAndroid={'transparent'}
                                    style={{ flex: 1, fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setState({park_money:txt})}
                                />
                            </View>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                {
                                    park_image.map((item, index) => {
                                        return (
                                            <Image
                                                key={index}
                                                source={{ uri: item }}
                                                resizeMode={'cover'}
                                                style={{ width: 70, height: 70, marginRight: 10, borderRadius: 10 }}
                                            />
                                        )
                                    })
                                }
                                <TouchableOpacity onPress={() => this.setState({ pickType: 'park', isOpen: true })} style={styles.upload_item}>
                                    <Icon name='add-outline' size={25} color="#BBBBBB" />
                                </TouchableOpacity>
                            </View>
                            <View style={{ paddingVertical: 15 }}>
                                <Text style={{ fontSize: 12, color: '#999999' }}>请上传照片凭证，支持上传照片</Text>
                            </View>
                        </View>
                        <View style={[styles.upload_view, { marginBottom: 10 }]}>
                            <View style={styles.input_rows}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>其他费用</Text>
                                <TextInput
                                    placeholder='如代付了其他费用，请补充金额'
                                    underlineColorAndroid={'transparent'}
                                    style={{ flex: 1, fontSize: 14, color: "#333", textAlign: 'right' }}
                                    onChangeText={(txt)=>this.setState({other_money:txt})}
                                />
                            </View>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                                {
                                    other_image.map((item, index) => {
                                        return (
                                            <Image
                                                key={index}
                                                source={{ uri: item }}
                                                resizeMode={'cover'}
                                                style={{ width: 70, height: 70, marginRight: 10, borderRadius: 10 }}
                                            />
                                        )
                                    })
                                }
                                <TouchableOpacity onPress={() => this.setState({ pickType: 'other', isOpen: true })} style={styles.upload_item}>
                                    <Icon name='add-outline' size={25} color="#BBBBBB" />
                                </TouchableOpacity>
                            </View>
                            <View style={{ paddingVertical: 15 }}>
                                <Text style={{ fontSize: 12, color: '#999999' }}>请上传照片凭证，支持上传照片</Text>
                            </View>
                        </View>
                    </View>
                    <View style={{ paddingHorizontal: 15, paddingBottom: 20 }}>
                        <Text style={{ fontSize: 12, color: '#999999' }}>如果不涉及费用，无需填写相关信息</Text>
                        <TouchableOpacity onPress={()=>this.onSubmit()} style={styles.save_btn}>
                            <Text style={{ fontSize: 16, color: "#000", fontWeight: 'bold' }}>保存</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                <ImagePicker
                    isOpen={this.state.isOpen}
                    onCancel={() => this.setState({ isOpen: false })}
                    onPickImage={(e) => this.pickImageSuc(e)}
                />
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    upload_view: {
        backgroundColor: "#fff",
        borderRadius: 5,
        paddingHorizontal: 15
    },
    upload_item: {
        width: 70,
        height: 70,
        borderRadius: 5,
        backgroundColor: '#F5F5F5',
        alignItems: 'center',
        justifyContent: 'center'
    },
    input_rows: {
        height: 47,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    save_btn: {
        height: 45,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#F1B603",
        borderRadius: 10,
        marginTop: 20
    }
})