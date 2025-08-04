import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput
} from 'react-native'
import Header from '../../component/header'
import Api from '../../api/api'
import Loading from '../../component/loading'
import util from '../../common/utils'
import myStorage from '../../common/myStorage'

export default class changePassword extends Component{
    constructor(props){
        super(props)
        this.state={
            isLoading:false,
            isSend:false,
            seconds:119,
            phone:'',
            code:'',
            password:'',
            password_again:'',
            userData:null
        }
    }

    async componentDidMount(){
        let userData = await myStorage.getStorageJson('userData')
        this.setState({
            phone:userData.phone
        })
    }

    setLoading(val){
        this.setState({isLoading:val})
    }

    sendCode(){
        let {phone} = this.state
        if(!phone){
            util.onToast('请输入手机号码')
        }
        let obj={
            phone,
            type:'recover'
        }
        this.setLoading(true)
        Api.getCode(obj).then(res=>{
            this.setLoading(false)
            util.onToast(res.msg)
            if(res.status==0){
                this.setState({isSend:true,seconds:119})
                this.sendSuc()
            }
        })
    }

    sendSuc(){
        this.timer&&clearInterval(this.timer)
        this.timer = setInterval(() => {
            let {seconds} = this.state
            seconds--
            if(seconds<=0){
                this.timer&&clearInterval(this.timer)
                this.setState({isSend:false})
            }
            this.setState({seconds})
        }, 1000);
    }

    onSubmit(){
        let {phone,code,password,password_again} = this.state
        if(!phone){
            util.onToast('请输入手机号码')
            return false
        }
        if(!code){
            util.onToast('请输入验证码')
            return false
        }
        if(!password){
            util.onToast('请输入新的登录密码')
            return false
        }
        if(password!=password_again){
            util.onToast('2次输入的密码不一致')
            return false
        }
        this.setLoading(true)
        let obj={
            phone,
            code,
            password,
            confirm:password_again
        }
        Api.findPassword(obj).then(res=>{
            this.setLoading(false)
            util.onToast(res.msg)
            if(res.status==0){
                this.props.navigation.pop()
            }
        })
    }

    render(){
        let {isSend,seconds} = this.state
        return(
            <View style={{flex:1,backgroundColor:"#fff"}}>
                <Header navigation={this.props.navigation} initObj={{title:"修改账号密码"}}/>
                <View style={styles.index_view}>
                    <View style={styles.input_rows}>
                        <View style={styles.rows_left}>
                            <Text style={{fontSize:14,color:"#333333"}}>+86</Text>
                        </View>
                        <TextInput
                            editable={false}
                            defaultValue={this.state.phone}
                            style={styles.input_txt}
                            placeholder={'请输入手机号码'}
                            placeholderTextColor="#999"
                            underlineColorAndroid={'transparent'}
                            onChangeText={(txt)=>this.setState({phone:txt})}
                        />
                    </View>
                    <View style={styles.input_rows}>
                        <View style={styles.rows_left}>
                            <Text style={{fontSize:14,color:"#333333"}}>验证码</Text>
                        </View>
                        <TextInput
                            style={styles.input_txt}
                            placeholder={'请输入手机验证码'}
                            placeholderTextColor="#999"
                            underlineColorAndroid={'transparent'}
                            onChangeText={(txt)=>this.setState({code:txt})}
                        />
                        <TouchableOpacity onPress={()=>this.sendCode()} disabled={isSend} style={{paddingLeft:15}}>
                            <Text style={{fontSize:13,color:"#006838"}}>{isSend?`${seconds}s`:'获取验证码'}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.input_rows}>
                        <View style={styles.rows_left}>
                            <Text style={{fontSize:14,color:"#333333"}}>新密码</Text>
                        </View>
                        <TextInput
                            style={styles.input_txt}
                            placeholder={'请输入新密码'}
                            placeholderTextColor="#999"
                            underlineColorAndroid={'transparent'}
                            onChangeText={(txt)=>this.setState({password:txt})}
                            secureTextEntry
                        />
                    </View>
                    <View style={styles.input_rows}>
                        <View style={styles.rows_left}>
                            <Text style={{fontSize:14,color:"#333333"}}>新密码</Text>
                        </View>
                        <TextInput
                            style={styles.input_txt}
                            placeholder={'请重复输入新密码'}
                            placeholderTextColor="#999"
                            underlineColorAndroid={'transparent'}
                            onChangeText={(txt)=>this.setState({password_again:txt})}
                            secureTextEntry
                        />
                    </View>
                </View>
                <View style={{paddingVertical:12,paddingHorizontal:15,borderTopWidth:1,borderTopColor:"#eee"}}>
                    <TouchableOpacity onPress={()=>this.onSubmit()} style={styles.confirm_btn}>
                        <Text style={{fontSize:15,color:"#000000"}}>确认修改</Text>
                    </TouchableOpacity>
                </View>
                {this.state.isLoading&&<Loading/>}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    index_view:{
        paddingHorizontal:15,
        borderTopWidth:1,
        borderTopColor:"#EEEEEE",
        flex:1
    },
    input_rows:{
        flexDirection:'row',
        height:55,
        borderBottomWidth:1,
        borderBottomColor:"#eee",
        alignItems:'center'
    },
    rows_left:{
        width:77,
        justifyContent:'center'
    },
    input_txt:{
        flex:1,
        fontSize:14,
        color:"#333",
        padding:0
    },
    confirm_btn:{
        height:45,
        backgroundColor:"#F1B603",
        borderRadius:7.5,
        alignItems:'center',
        justifyContent:'center'
    }
})