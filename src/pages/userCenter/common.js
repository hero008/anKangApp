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
import Icon from 'react-native-vector-icons/Ionicons'
//通用 界面
export default class common extends Component {
    constructor(props) {
        super(props)
        this.state = {

        }
    }

    linkJUmp(title){
        this.props.navigation.push('articleDetail',{
            title
        })
    }

    render() {
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '通用' }} />
                <View style={{ marginTop: 10 }}>
                    <TouchableOpacity onPress={() => this.linkJUmp('计价规则')} style={styles.rows_item}>
                        <Text style={{ fontSize: 15, color: '#1C2438' }}>计价规则</Text>
                        <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.linkJUmp('用户协议')} style={styles.rows_item}>
                        <Text style={{ fontSize: 15, color: '#1C2438' }}>用户协议</Text>
                        <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.linkJUmp('隐私政策')} style={styles.rows_item}>
                        <Text style={{ fontSize: 15, color: '#1C2438' }}>隐私政策</Text>
                        <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => this.linkJUmp('关于我们')} style={styles.rows_item}>
                        <Text style={{ fontSize: 15, color: '#1C2438' }}>关于我们</Text>
                        <Icon name='chevron-forward-outline' size={15} color={'#C8C8C8'} />
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
}
const styles = StyleSheet.create({
    rows_item: {
        backgroundColor: "#fff",
        height: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#f7f7f7"
    }
})